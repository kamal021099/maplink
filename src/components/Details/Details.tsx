type Props = { heading?: string };

export default function Details({ heading = "Test Detail" }: Props) {
  return <div className="p-4 text-white bg-black rounded-md">{heading}</div>;
}
