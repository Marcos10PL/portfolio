type Props = {
  children: string;
  align?: "left" | "center" | "right";
  from?: "left" | "right";
};

export default function TrailHeading({
  children,
  align = "left",
  from = "left",
}: Props) {
  return (
    <h2
      data-trail-heading
      data-text={children}
      className={`trail-heading trail-heading--${align} trail-heading--from-${from}`}
    >
      {children}
    </h2>
  );
}
