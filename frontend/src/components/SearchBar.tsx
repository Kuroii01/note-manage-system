interface Props {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBar({ value, onChange }: Props) {
  return (
    <input
      type="text"
      placeholder="🔍 搜索标题或内容…"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
