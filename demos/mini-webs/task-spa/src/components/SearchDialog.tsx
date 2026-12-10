import { useCallback, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useDebounceSearch } from "@/hooks/useDebounceSearch";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";

export function SearchDialog() {
  const [open, setOpen] = useState(false);
  const { inputValue, setInputValue } = useDebounceSearch();

  const toggle = useCallback(() => {
    setOpen((value) => !value);
  }, []);

  useKeyboardShortcut("mod+k", toggle);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>搜索任务</DialogTitle>
        </DialogHeader>
        <Input
          autoFocus
          placeholder="搜索任务标题..."
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
        />
      </DialogContent>
    </Dialog>
  );
}
