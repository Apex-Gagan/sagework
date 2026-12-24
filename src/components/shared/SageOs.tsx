import { SAGE_OS } from '../../data/sageOs';

/** The four stages, side by side: a short label for each, or what happens in it. */
export function SageOs({ variant }: { variant: 'label' | 'detail' }) {
  return (
    <ol className="os-steps">
      {SAGE_OS.map((stage, i) => (
        <li className="os-step on" key={stage.name}>
          <span className="sn">{`Stage ${i + 1}`}</span>
          <h3 className="st">{stage.name}</h3>
          <p className="ss">{stage[variant]}</p>
        </li>
      ))}
    </ol>
  );
}
