type Props = { heading?: string; styles?: any };

export default function Details({ heading = "Test Detail", styles }: Props) {
  return (
    <div
      className="p-4 text-white bg-black rounded-md absolute z-[10002]"
      style={{ ...styles }}
    >
      {heading}
    </div>
  );
}
