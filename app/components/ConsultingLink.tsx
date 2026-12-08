/**
 * Secondary link from a featured demo to the consulting page on parivox.net.
 * `ref` is kept by the log-based analytics, so the consulting page's views
 * show which demo sent each visitor.
 */
export default function ConsultingLink({ from }: { from: "handoff" | "narrator" }) {
  return (
    <a className="text-link consulting-link" href={`https://parivox.net/consulting/?ref=${from}`}>
      Want this for your business?
    </a>
  );
}
