import css from './NoodleBowl.module.css';

/**
 * The app logo without its background. Same drawing as public/logo.svg.
 * It lifts its noodles and blinks once. The small one, for a header, has no stars and keeps blinking now and then.
 */
export function NoodleBowl({ small = false }: { small?: boolean }) {
  return (
    <svg className={small ? css.small : css.bowl} viewBox={small ? '13 11 74 74' : '0 0 100 100'} aria-hidden="true">
      <path className={css.noodle} d="M26 53C28 44 38 42 50 42S72 44 74 53Z" />
      <g className={css.lift}>
        <path className={css.stick} d="M27 29L77 23" />
        <path className={css.noodle} d="M37 62V26Q37 18 45 18H54Q62 18 62 26V62Z" />
        <path className={css.strand} d="M43.25 61V24M49.5 61V22M55.75 61V24" />
        <path className={css.stick} d="M26 36L78 30" />
      </g>
      <path className={css.dish} d="M19 52H81C85 73 70 83 50 83C30 83 15 73 19 52Z" />
      <g className={css.eyes}>
        <circle cx="35" cy="65" r="5" />
        <circle cx="65" cy="65" r="5" />
        <g className={css.shine}>
          <circle cx="36.8" cy="63.2" r="1.9" />
          <circle cx="66.8" cy="63.2" r="1.9" />
          <circle cx="33.5" cy="67" r="1" />
          <circle cx="63.5" cy="67" r="1" />
        </g>
      </g>
      <path className={css.mouth} d="M46 68q2 3 4 0q2 3 4 0" />
      <ellipse className={css.cheek} cx="31" cy="73" rx="4" ry="2.5" />
      <ellipse className={css.cheek} cx="69" cy="73" rx="4" ry="2.5" />
      {!small && (
        <>
          <path className={css.star} d="M14 14q1 5 6 6q-5 1-6 6q-1-5-6-6q5-1 6-6Z" />
          <path className={css.star} d="M87 8q1 4 5 5q-4 1-5 5q-1-4-5-5q4-1 5-5Z" />
          <path className={css.star} d="M91 40q.8 3.2 4 4q-3.2.8-4 4q-.8-3.2-4-4q3.2-.8 4-4Z" />
        </>
      )}
    </svg>
  );
}
