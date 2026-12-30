import { useState } from "react";
import type { Character, CharacterPatch } from "../../lib/api";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
type Props = {
  kind: "notes" | "equipment" | "spells" | "stats";
  character: Character;
  save: (value: CharacterPatch) => void;
  busy: boolean;
};
const labels = {
  strength: "Força",
  dexterity: "Destreza",
  constitution: "Constituição",
  intelligence: "Inteligência",
  wisdom: "Sabedoria",
  charisma: "Carisma",
};
export default function Editor({ kind, character: c, save, busy }: Props) {
  type Row = { name: string; description?: string } & (
    { type?: string; quantity: number } | { level: number; prepared: boolean }
  );
  const [rows, set] = useState<Row[]>(() =>
    kind === "equipment"
      ? (c.equipment?.map(({ name, type, quantity, description }) => ({
          name,
          type,
          quantity,
          description,
        })) ?? [])
      : (c.spells?.map(({ name, level, prepared, description }) => ({
          name,
          level,
          prepared,
          description,
        })) ?? []),
  );
  const stats = kind === "stats";
  const title = stats
    ? "Editar ficha"
    : kind === "notes"
      ? "Anotações"
      : kind === "equipment"
        ? "Equipamentos"
        : "Magias";
  const form = (
    <form
      className="bg-card border rounded-lg p-4 space-y-4 mb-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        if (stats) {
          const attributes = { ...c.attributes };
          for (const key of Object.keys(attributes) as Array<
            keyof typeof attributes
          >)
            attributes[key] = Number(data.get(key));
          save({
            name: String(data.get("name")),
            level: Number(data.get("level")),
            experience: Number(data.get("experience")),
            attributes,
            ...(Number(data.get("hp")) !== c.combat.currentHp
              ? { combat: { currentHp: Number(data.get("hp")) } }
              : {}),
          });
        } else if (kind === "notes") save({ notes: String(data.get("notes")) });
        else save({ [kind]: rows });
      }}
    >
      {stats ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <label>
            Nome
            <Input name="name" defaultValue={c.name} maxLength={50} required />
          </label>
          <label>
            Nível
            <Input
              type="number"
              name="level"
              min={1}
              max={20}
              defaultValue={c.level}
              required
            />
          </label>
          <label>
            Experiência
            <Input
              type="number"
              name="experience"
              min={0}
              max={1e9}
              defaultValue={c.experience}
              required
            />
          </label>
          <label>
            Vida atual
            <Input
              type="number"
              name="hp"
              min={0}
              max={c.combat.maxHp}
              defaultValue={c.combat.currentHp}
              required
            />
          </label>
          {(Object.keys(labels) as Array<keyof typeof labels>).map((key) => (
            <label key={key}>
              {labels[key]}
              <Input
                type="number"
                min={1}
                max={30}
                required
                name={key}
                defaultValue={c.attributes[key]}
              />
            </label>
          ))}
        </div>
      ) : kind === "notes" ? (
        <label>
          {title}
          <Textarea
            rows={8}
            name="notes"
            maxLength={5000}
            defaultValue={c.notes}
          />
        </label>
      ) : (
        <>
          {rows.map((row, index) => {
            const update = (value: Partial<typeof row>) =>
              set(
                rows.map((item, i) =>
                  index === i ? { ...row, ...value } : item,
                ),
              );
            return (
              <fieldset className="grid sm:grid-cols-3 gap-3" key={index}>
                <legend>
                  {title} {index + 1}
                </legend>
                <label>
                  Nome
                  <Input
                    required
                    maxLength={50}
                    value={row.name}
                    onChange={(e) => update({ name: e.target.value })}
                  />
                </label>
                {"quantity" in row ? (
                  <>
                    <label>
                      Quantidade
                      <Input
                        type="number"
                        min={1}
                        max={999}
                        required
                        value={row.quantity}
                        onChange={(e) => update({ quantity: +e.target.value })}
                      />
                    </label>
                    <label>
                      Tipo
                      <Input
                        maxLength={50}
                        value={row.type ?? ""}
                        onChange={(e) =>
                          update({ type: e.target.value || undefined })
                        }
                      />
                    </label>
                  </>
                ) : (
                  <>
                    <label>
                      Círculo
                      <Input
                        required
                        type="number"
                        min={0}
                        max={9}
                        value={row.level}
                        onChange={(e) => update({ level: +e.target.value })}
                      />
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={row.prepared}
                        onChange={(e) => update({ prepared: e.target.checked })}
                      />{" "}
                      Preparada
                    </label>
                  </>
                )}
                <label>
                  Descrição
                  <Input
                    maxLength={1000}
                    value={row.description ?? ""}
                    onChange={(e) => update({ description: e.target.value })}
                  />
                </label>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => set(rows.filter((_, i) => index !== i))}
                >
                  Remover da lista
                </Button>
              </fieldset>
            );
          })}
          <Button
            className="mr-2"
            type="button"
            variant="outline"
            disabled={rows.length >= 100}
            onClick={() =>
              set([
                ...rows,
                kind === "equipment"
                  ? { name: "", quantity: 1, type: undefined, description: "" }
                  : { name: "", level: 0, prepared: false, description: "" },
              ])
            }
          >
            Adicionar
          </Button>
        </>
      )}
      <Button disabled={busy} type="submit">
        Salvar
      </Button>
    </form>
  );
  return stats ? (
    <details className="mb-4">
      <summary className="cursor-pointer text-secondary">{title}</summary>
      {form}
    </details>
  ) : (
    form
  );
}
