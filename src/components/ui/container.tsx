import React from "react";

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "default" | "narrow" | "wide";
}

export function Container({
  size = "default",
  className = "",
  children,
  ...props
}: ContainerProps) {
  const sizeStyles = {
    narrow: "max-w-[calc(56rem+3rem)]",
    default: "max-w-[1200px]",
    wide: "max-w-[calc(80rem+3rem)]",
  };

  return (
    <div
      className={`mx-auto w-full px-6 ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
