open OneBindings
@react.component
let make = () => {
  let (count, setCount) = React.useState(() => 0)
  let x = useValue(0.)
  let current = useCurrent(x)
  let plan = pan({outputs: {translationX: x}})
  let dragRef = useGesture(plan)
  <main>
    <h1>{React.string("ReScript + One")}</h1>
    <button onClick={_ => {
      setCount(n => n + 1)
      x->setSource(spring(100.))->ignore
    }}>{React.string("Spring " ++ Int.toString(count))}</button>
    <Button onClick={_ => x->set(0.)}>{React.string("Reset")}</Button>
    {createDrag("div", {
      ref: dragRef,
      motion: {translateX: x},
      style: {touchAction: "none", padding: 20},
      children: React.string("Drag me: " ++ Float.toString(current)),
    })}
  </main>
}
