import { PropsWithChildren } from "react";

type SectionCardProps = PropsWithChildren<{
  title: string;
  description: string;
  className?: string;
}>;

export function SectionCard({ title, description, className, children }: SectionCardProps) {
  return (
    <section className={className ? `section-card ${className}` : "section-card"}>
      <div className="section-header">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
