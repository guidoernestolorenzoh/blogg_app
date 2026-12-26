import {
  EmptyState,
  Input,
  Label,
  Tag,
  TagGroup,
  ComboBox,
  ListBox,
} from "@heroui/react";
import { useState } from "react";

const sinAcentos = (texto) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const TagInput = ({ tags, setTags, suggestions = [] }) => {
  const [input, setInput] = useState("");
  const [comboKey, setComboKey] = useState(0);

  const addTag = (name) => {
    const newTag = name?.trim();
    if (!newTag) return;

    const isDuplicate = tags.some(
      (t) => t.name.toLowerCase() === newTag.toLowerCase(),
    );
    if (!isDuplicate && tags.length < 5) {
      setTags([...tags, { id: crypto.randomUUID(), name: newTag }]);
    }
    setInput("");
    setComboKey((k) => k + 1);
  };

  const handleKeyDown = (e) => {
    if ((e.key === "Enter" || e.key === ",") && input.trim()) {
      e.preventDefault();

      const coincidencia = suggestions.find(
        (s) => sinAcentos(s.name) === sinAcentos(input.trim()),
      );
      addTag(coincidencia ? coincidencia.name : input);
    } else if (e.key === "Backspace" && !input && tags.length) {
      setTags(tags.slice(0, -1));
    }
  };

  const onRemoveTags = (keys) => {
    setTags(tags.filter((tag) => !keys.has(String(tag.id))));
  };

  const disponibles = suggestions.filter(
    (s) => !tags.some((t) => t.name.toLowerCase() === s.name.toLowerCase()),
  );

  return (
    <div className="flex flex-col gap-2">
      <TagGroup selectionMode="multiple" onRemove={onRemoveTags}>
        <TagGroup.List
          items={tags}
          renderEmptyState={() => (
            <EmptyState className="p-1">No hay etiquetas</EmptyState>
          )}
        >
          {(tag) => (
            <Tag id={tag.id} textValue={tag.name}>
              {tag.name}
            </Tag>
          )}
        </TagGroup.List>
      </TagGroup>

      <ComboBox
        key={comboKey}
        allowsCustomValue
        allowsEmptyCollection
        menuTrigger="input"
        inputValue={input}
        onInputChange={setInput}
        value={null}
        onChange={(key) => key && addTag(String(key))}
        isDisabled={tags.length >= 5}
        variant="secondary"
        defaultFilter={(textValue, inputValue) =>
          sinAcentos(textValue).includes(sinAcentos(inputValue))
        }
      >
        <Label>Tags</Label>
        <ComboBox.InputGroup>
          <Input
            className="inputs-rounded outline-none focus:outline-none focus:ring-0 focus:border-zinc-300 dark:focus:border-zinc-600 data-[focus-visible=true]:ring-0 data-[focus-visible=true]:border-zinc-300 dark:data-[focus-visible=true]:border-zinc-600"
            placeholder="Escribe o escoge una etiqueta"
            onKeyDown={handleKeyDown}
          />
          <ComboBox.Trigger />
        </ComboBox.InputGroup>
        <ComboBox.Popover>
          <ListBox className="max-h-64 overflow-y-auto">
            {disponibles.map((s) => (
              <ListBox.Item
                key={s.name}
                id={s.name}
                textValue={s.name}
                className="flex w-full items-center justify-between"
              >
                <Label>{s.name}</Label>
                <span className="text-muted text-sm">
                  {s.count} {s.count === 1 ? "post" : "posts"}
                </span>
              </ListBox.Item>
            ))}
          </ListBox>
        </ComboBox.Popover>
      </ComboBox>
    </div>
  );
};

export default TagInput;
