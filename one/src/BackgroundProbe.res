let square = async (x: int) => {
  %raw(`"use background"`)->ignore
  x * x
}
