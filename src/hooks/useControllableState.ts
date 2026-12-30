import { useEffect, useRef, useState } from "react";

type SetStateAction<T> = T | ((previous: T) => T);

interface UseControllableStateOptions<T> {
  value?: T;
  defaultValue: T;
  onChange?: (value: T) => void;
}

export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: UseControllableStateOptions<T>): [T, (next: SetStateAction<T>) => void] {
  const [uncontrolledValue, setUncontrolledValue] = useState<T>(defaultValue);
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : uncontrolledValue;
  const currentValueRef = useRef(currentValue);

  useEffect(() => {
    currentValueRef.current = currentValue;
  }, [currentValue]);

  const setValue = (next: SetStateAction<T>) => {
    const resolved =
      typeof next === "function" ? (next as (previous: T) => T)(currentValueRef.current) : next;

    if (!isControlled) {
      setUncontrolledValue(resolved);
    }
    currentValueRef.current = resolved;
    onChange?.(resolved);
  };

  return [currentValue, setValue];
}
