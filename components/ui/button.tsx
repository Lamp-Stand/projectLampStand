interface ButtonProps {
  text: string;
  onClick: () => void;
  className?: string;
  isDisabled?: boolean;
}

const Button = ({ text, onClick, className, isDisabled }: ButtonProps) => {
  return (
    <button
      className={`bg-[#335E78] text-white px-4 py-3 border border-[#335E78] rounded-lg w-full ${className || ""} ${isDisabled ? "bg-[#828282] cursor-not-allowed" : ""}`}
      onClick={onClick}
      disabled={isDisabled}
    >
      {text}
    </button>
  );
};

export default Button;
