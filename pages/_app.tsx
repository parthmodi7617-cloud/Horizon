import "@fontsource-variable/noto-sans-devanagari";
import "@fontsource-variable/inter";
import "./style.css";
export default function App({
  Component,
  pageProps,
}: import("next/app").AppProps) {
  return <Component {...pageProps} />;
}
