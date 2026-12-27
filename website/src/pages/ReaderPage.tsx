import { useParams } from "react-router-dom";
import ReaderView from "../components/ReaderView";

export default function ReaderPage(): JSX.Element {
  const { docId } = useParams<{ docId: string }>();
  return <ReaderView docId={docId ?? ""} />;
}
