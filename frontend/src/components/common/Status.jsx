export default function Status({ text }) {
  return text ? <p className="status">{text}</p> : null;
}