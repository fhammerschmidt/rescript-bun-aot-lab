@genType.import(("react", "ReactElement"))
type element
@genType.import(("one/values", "Value"))
type value<'a>
@genType.import(("one/values", "MotionSource"))
type source
type motion = {translateX: value<float>}
type props = {motion: motion}
@module("one/values") external useValue: float => value<float> = "useValue"
@module("one/values") @scope("Values") external spring: float => source = "spring"
@send external setSource: (value<float>, source) => promise<bool> = "setSource"
@module("react") external createElement: (string, props) => element = "createElement"
let animate = (x: value<float>, to_: float) => x->setSource(spring(to_))
let make = () => {
  let x = useValue(0.)
  createElement("div", {motion: {translateX: x}})
}
