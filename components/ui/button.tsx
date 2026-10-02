interface ButtonProps {
  text: string;
  onClick?: () => void;
  className?: string;
  isDisabled?: boolean;
}

const Button = ({ text, onClick, className, isDisabled }: ButtonProps) => {
  return (
    <button
      className={`rounded-lg border border-primary bg-primary px-4 py-3 text-white ${className || ""} ${isDisabled ? "cursor-not-allowed bg-muted" : ""}`}
      onClick={onClick}
      disabled={isDisabled}
    >
      {text}
    </button>
  );
};

export default Button;
