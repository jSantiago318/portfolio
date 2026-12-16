import { transit } from './content';

/** Fig. 2: the Mayagüez real-time stack, top to bottom. */
export function TransitFigure() {
  return (
    <ol className="grid gap-0 w-full max-w-[440px] list-none m-0 p-0" aria-label="The real-time stack, from bus GPS to the rider app">
      {transit.flow.map(([name, what], i) => (
        <li key={name} className="relative">
          <div className="rounded-[4px] border border-line-strong bg-bg px-4 py-3">
            <span className="font-display font-semibold text-[17px]">{name}</span>
            <span className="block text-[15px] text-muted">{what}</span>
          </div>
          {i < transit.flow.length - 1 && <span aria-hidden="true" className="block mx-auto h-5 w-px bg-muted/60" />}
        </li>
      ))}
    </ol>
  );
}
