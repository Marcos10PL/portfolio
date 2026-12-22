type Props = {
  children: string;
  align?: "left" | "center" | "right";
  /** Z której strony wlatuje smuga (od tej strony zapalają się litery). */
  from?: "left" | "right";
};

/** Tytuł sekcji, przez który przelatuje smuga. */
export default function TrailHeading({
  children,
  align = "left",
  from = "left",
}: Props) {
  return (
    <h2
      data-trail-heading
      className={`trail-heading trail-heading--${align} trail-heading--from-${from}`}
    >
      {children}
    </h2>
  );
}
