import { placeById, artworkById } from "../domain/catalogue";
export function PlaceIcon({ i }: { i: number }) {
  const { sheet, cell } = placeById[i].art;
  const { rows, columns, file } = artworkById[sheet];
  return (
    <i
      className="icon"
      style={{
        backgroundImage:
          "url(" +
          ((window as any).assets?.[sheet] || file) +
          ")",
        backgroundPosition:
          (cell % columns) * (100 / (columns - 1)) + "% " + Math.floor(cell / columns) * (100 / (rows - 1)) + "%",
        backgroundSize: columns * 100 + "% " + rows * 100 + "%",
      }}
    />
  );
}
