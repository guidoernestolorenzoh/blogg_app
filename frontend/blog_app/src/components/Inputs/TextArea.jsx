const TextArea = ({ariaLevel, type, value, rows, onChange, placeholder, className}) => {
  return (
    <textarea
      aria-level={ariaLevel}
      type={type}
      value={value}
      onChange={onChange}      
      placeholder={placeholder}
      className={className}
      rows={rows}
    />
  );
};

export default TextArea;
