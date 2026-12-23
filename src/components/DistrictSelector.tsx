import { districts } from "../domain/catalogue";
export function DistrictSelector({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <select className="district-select" aria-label="Map district" value={value} onChange={event => onChange(event.target.value)}>
    <option value="all">All Shanghai</option>
    {districts.map(district => <option key={district.id} value={district.id}>{district.name.en} · {district.name.zh}</option>)}
  </select>;
}
