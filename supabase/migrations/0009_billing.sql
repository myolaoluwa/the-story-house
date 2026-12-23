begin;
create table public.invoices(
 id uuid primary key default gen_random_uuid(),project_id uuid not null unique references public.projects,
 number bigint generated always as identity unique, amount bigint not null check(amount>0),
 currency text not null,precision_digits int not null, due date not null, created_at timestamptz default now(),
 state text not null default 'draft' check(state in ('draft','issued','void')), issued_at timestamptz
);
create table public.payments(
 id uuid primary key,invoice_id uuid not null references public.invoices, amount bigint not null check(amount<>0),
 currency text not null,verified_at timestamptz default now()
);
create index invoice_payments on public.payments(invoice_id);
create table operations.verification(
 payment_id uuid primary key references public.payments,actor uuid not null references public.profiles,
 evidence text unique not null check(length(trim(evidence)) between 5 and 300)
);
alter table public.invoices enable row level security;
alter table public.payments enable row level security;
revoke all on public.invoices,public.payments from public,anon,authenticated;
grant select on public.invoices,public.payments to authenticated;
create policy bill_scope on public.invoices for select to authenticated using(
 public.project_role(project_id) in ('admin','manager') or (public.project_role(project_id)='client' and state<>'draft'));
create policy payment_scope on public.payments for select to authenticated using(
 exists (
   select 1
   from public.invoices i
   join public.projects p on p.id=i.project_id
   where i.id=payments.invoice_id
     and public.project_role(p.id) is not null
 )
);

create function public.bill_action(pid uuid,op text,args jsonb) returns uuid language plpgsql security definer set search_path='' as $$
declare p public.projects; bill public.invoices; total bigint; delta bigint; payment uuid; access_role text;
begin
 select * into p from public.projects where id=pid for update;
 access_role:=public.project_role(pid);
 if access_role is null or access_role not in ('manager','admin') then raise exception 'denied'; end if;
 if op='draft' then
  insert into public.invoices(project_id,amount,currency,precision_digits,due)
  select pid,(select sum(amount) from public.quote_items where quote_id=q.id),q.currency,q.precision_digits,(args->>'due')::date
  from public.quotes q where q.id=p.quote_id and q.state='accepted' returning * into strict bill;
  if not isfinite(bill.due) then raise exception 'invalid date'; end if;
 else
  select * into strict bill from public.invoices where project_id=pid and id=(args->>'invoice')::uuid for update;
  select coalesce(sum(amount),0) into total from public.payments where invoice_id=bill.id;
  if op='issue' and bill.state='draft' then
   update public.invoices set state='issued',issued_at=now() where id=bill.id;
   insert into public.notification_outbox(enquiry_id,kind,idempotency_key) values(p.enquiry_id,'invoice_issued','invoice:'||bill.id);
  elsif op='void' and total=0 and bill.state<>'void' then
   update public.invoices set state='void' where id=bill.id;
  elsif op in ('payment','refund') and access_role='admin' and bill.state='issued' then
   delta:=(args->>'amount')::bigint;
   if delta<=0 or (args->>'currency') is distinct from bill.currency then raise exception 'invalid payment'; end if;
   if op='refund' then delta:=-delta; end if;
   payment:=(args->>'retry')::uuid;
   if exists(select from public.payments where id=payment and invoice_id=bill.id and amount=delta) then return bill.id; end if;
   if total+delta not between 0 and bill.amount then raise exception 'invalid balance'; end if;
   insert into public.payments(id,invoice_id,amount,currency) values(payment,bill.id,delta,bill.currency);
   insert into operations.verification values(payment,auth.uid(),trim(args->>'evidence'));
  else raise exception 'invalid action'; end if;
 end if;
 insert into operations.audit(actor,action,target,rationale) values(auth.uid(),'invoice_'||op,bill.id,payment::text);
 return bill.id;
end $$;
revoke all on function public.bill_action(uuid,text,jsonb) from public,anon;
grant execute on function public.bill_action(uuid,text,jsonb) to authenticated;
commit;
