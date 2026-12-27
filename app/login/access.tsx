import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CircleAlert, ArrowUpRight } from "lucide-react";
import { Wordmark } from "@/app/masthead";
import book from "@/public/coastal-pop-up.webp";
import "./access.css";

export function Access({
  heading,
  description,
  children,
}: {
  heading: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="access">
      <div className="accessBrand">
        <Wordmark />
      </div>
      <div className="accessArt" aria-hidden="true">
        <Image alt="" src={book} sizes="(max-width: 820px) 0px, 42vw" />
      </div>
      <div className="accessBody">
        <div className="accessPanel">
          <h1>{heading}</h1>
          <p className="accessIntro">{description}</p>
          {children}
        </div>
      </div>
      <div className="accessFoot">
        <Link href="/">
          <ArrowLeft size={16} />
          Back to website
        </Link>
        <Link href="/contact/general">
          Need help?
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </div>
  );
}

export function AccessMessage({
  children,
  error = false,
}: {
  children: React.ReactNode;
  error?: boolean;
}) {
  return (
    <p className="accessMessage" role={error ? "alert" : "status"}>
      <CircleAlert size={18} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
