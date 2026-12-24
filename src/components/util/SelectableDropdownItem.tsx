import { Checkbox, Radio } from "antd";

type SelectableDropdownItemProps = {
    item: { id: string };
    title: string;
    checked: boolean;
    disabled?: boolean;
    multipleChoice: boolean;
    onToggle: (itemId: string, checked: boolean) => void;
};

function SelectableDropdownItem({
    item,
    title,
    checked,
    disabled = false,
    multipleChoice,
    onToggle,
}: SelectableDropdownItemProps) {
    return (
        <div className="rounded-md px-2 py-1 transition-colors hover:bg-highlight/20">
            {multipleChoice ? (
                <Checkbox
                    checked={checked}
                    disabled={disabled}
                    onChange={function (event) {
                        onToggle(item.id, event.target.checked);
                    }}
                >
                    <span className="text-sm text-primary!">{title}</span>
                </Checkbox>
            ) : (
                <Radio
                    checked={checked}
                    disabled={disabled}
                    onChange={function (event) {
                        onToggle(item.id, event.target.checked);
                    }}
                >
                    <span className="text-sm text-primary!">{title}</span>
                </Radio>
            )}
        </div>
    );
}

export default SelectableDropdownItem;
