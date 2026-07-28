"use client";

import { Upload } from "lucide-react";
import NextImage from "next/image";
import { useRef, useState } from "react";
import type { AvatarType, Employee } from "@/types/api";

const presets = [
  "aurora",
  "nova",
  "cosmo",
  "pixel",
  "luna",
  "atlas",
  "echo",
  "orbit",
  "comet",
  "zen",
  "sage",
  "rio",
];
const presetGlyphs = [
  "✦",
  "◆",
  "●",
  "◈",
  "☾",
  "▲",
  "◎",
  "◉",
  "✧",
  "◇",
  "✺",
  "⬡",
];
const colors = [
  "#10b981",
  "#06b6d4",
  "#8b5cf6",
  "#f97316",
  "#ec4899",
  "#2563eb",
];

export function EmployeeAvatar({
  employee,
  size = "md",
}: {
  employee: Pick<
    Employee,
    | "firstName"
    | "lastName"
    | "avatarType"
    | "avatarUrl"
    | "avatarKey"
    | "avatarColor"
  >;
  size?: "sm" | "md" | "lg";
}) {
  const dimensions =
    size === "lg"
      ? "h-24 w-24 text-3xl"
      : size === "sm"
        ? "h-9 w-9 text-xs"
        : "h-11 w-11 text-sm";
  if (employee.avatarType === "UPLOAD" && employee.avatarUrl)
    return (
      <NextImage
        src={employee.avatarUrl}
        alt={`${employee.firstName} ${employee.lastName}`}
        width={96}
        height={96}
        unoptimized
        className={`${dimensions} rounded-2xl object-cover`}
      />
    );
  const presetIndex = Math.max(0, presets.indexOf(employee.avatarKey ?? ""));
  return (
    <span
      className={`${dimensions} inline-flex shrink-0 items-center justify-center rounded-2xl font-black text-white shadow-sm`}
      style={{
        background: `linear-gradient(135deg, ${employee.avatarColor}, #0f172a)`,
      }}
    >
      {employee.avatarType === "PRESET"
        ? presetGlyphs[presetIndex]
        : `${employee.firstName[0] ?? ""}${employee.lastName[0] ?? ""}`}
    </span>
  );
}

export interface AvatarValue {
  avatarType: AvatarType;
  avatarUrl: string | null;
  avatarKey: string | null;
  avatarColor: string;
}

export function AvatarSelector({
  value,
  onChange,
  firstName,
  lastName,
}: {
  value: AvatarValue;
  onChange: (value: AvatarValue) => void;
  firstName: string;
  lastName: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  async function upload(file?: File) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
      return setError("Use JPG, PNG or WebP.");
    if (file.size > 2 * 1024 * 1024)
      return setError("Image must be under 2 MB.");
    const image = new window.Image();
    image.onload = () => {
      const side = Math.min(image.width, image.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 320;
      canvas
        .getContext("2d")!
        .drawImage(
          image,
          (image.width - side) / 2,
          (image.height - side) / 2,
          side,
          side,
          0,
          0,
          320,
          320,
        );
      onChange({
        ...value,
        avatarType: "UPLOAD",
        avatarUrl: canvas.toDataURL("image/webp", 0.82),
        avatarKey: null,
      });
      setError("");
      URL.revokeObjectURL(image.src);
    };
    image.src = URL.createObjectURL(file);
  }
  return (
    <div className="rounded-3xl border bg-canvas/60 p-4">
      <div className="flex items-center gap-4">
        <EmployeeAvatar
          size="lg"
          employee={{
            firstName: firstName || "New",
            lastName: lastName || "Hire",
            ...value,
          }}
        />
        <div>
          <p className="font-extrabold">Profile avatar</p>
          <p className="text-xs text-muted">
            Preset, initials, or square-cropped upload.
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {presets.map((preset, index) => (
          <button
            type="button"
            key={preset}
            onClick={() =>
              onChange({
                ...value,
                avatarType: "PRESET",
                avatarKey: preset,
                avatarUrl: null,
                avatarColor: colors[index % colors.length],
              })
            }
            className={`grid h-10 w-10 place-items-center rounded-xl text-white ${value.avatarKey === preset && value.avatarType === "PRESET" ? "ring-2 ring-brand ring-offset-2" : ""}`}
            style={{
              background: `linear-gradient(135deg, ${colors[index % colors.length]}, #0f172a)`,
            }}
            aria-label={`Select ${preset} avatar`}
          >
            {presetGlyphs[index]}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() =>
            onChange({
              ...value,
              avatarType: "INITIALS",
              avatarKey: null,
              avatarUrl: null,
            })
          }
          className="rounded-full border px-4 py-2 text-xs font-extrabold"
        >
          Use initials
        </button>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-xs font-extrabold text-white dark:bg-white dark:text-slate-900"
        >
          <Upload className="h-3.5 w-3.5" /> Upload photo
        </button>
        <input
          ref={inputRef}
          hidden
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => void upload(event.target.files?.[0])}
        />
        {colors.map((color) => (
          <button
            type="button"
            key={color}
            onClick={() => onChange({ ...value, avatarColor: color })}
            className="h-7 w-7 rounded-full border-2 border-white shadow"
            style={{ background: color }}
            aria-label={`Use ${color} color`}
          />
        ))}
      </div>
      {error && (
        <p className="mt-2 text-xs font-semibold text-red-600">{error}</p>
      )}
    </div>
  );
}
