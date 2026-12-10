export const date = (n: number) =>
  new Date(n).toLocaleString("ja-JP", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
export const home = () => (innerWidth < 650 ? "/handy" : "/dashboard");
