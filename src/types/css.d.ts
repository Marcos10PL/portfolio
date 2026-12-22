import "react";

// Pozwala wpisywać zmienne CSS w `style`, np. style={{ "--accent": "#fff" }}
declare module "react" {
  interface CSSProperties {
    [variable: `--${string}`]: string | number | undefined;
  }
}
