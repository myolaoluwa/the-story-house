export default function CopyParagraphs({ body }: { body?: string }) {
  if (!body) return null;
  return (
    <div className="managed-paragraphs">
      {body.split(/\r?\n\s*\r?\n/).map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  );
}
