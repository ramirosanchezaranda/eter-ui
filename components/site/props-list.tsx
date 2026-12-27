import { getProps } from "@/lib/props";

/* What a component takes, one list for each type in its files. */
export function PropsList({ component }: { component: string }) {
  return (
    <>
      {getProps(component).map(({ name, props }) => (
        <section key={name} aria-labelledby={`props-${name}`}>
          <h3 id={`props-${name}`} className="font-mono">
            {name}
          </h3>
          <dl className="mt-3 border-t border-border">
            {props.map((prop) => (
              <div
                key={prop.name}
                className="grid gap-x-6 gap-y-1 border-b border-border py-3 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]"
              >
                <dt className="font-mono text-[13px] leading-6">
                  {prop.name}
                  {prop.required ? null : <span className="text-muted-foreground">?</span>}
                  <span className="block text-xs leading-5 [overflow-wrap:anywhere] text-muted-foreground">{prop.type}</span>
                </dt>
                <dd>{prop.description}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <p className="text-muted-foreground">
        A <code>?</code> means you can leave it out. They all take a <code>className</code> too.
      </p>
    </>
  );
}
