type value<'a>
type source
type gesture
type gestureRef
@module("one/values") external useValue: 'a => value<'a> = "useValue"
@module("one/values") external useCurrent: value<'a> => 'a = "useCurrent"
@send external get: value<'a> => 'a = "get"
@send external set: (value<'a>, 'a) => unit = "set"
@module("one/values") @scope("Values") external spring: float => source = "spring"
@send external setSource: (value<float>, source) => promise<bool> = "setSource"
type panOutputs = {translationX: value<float>}
type panOptions = {outputs: panOutputs}
@module("one/gestures") @scope("Gestures") external pan: panOptions => gesture = "pan"
@module("one/gestures") external useGesture: gesture => gestureRef = "useGesture"
type motion = {translateX: value<float>}
type style = {touchAction: string, padding: int}
type dragProps = {ref: gestureRef, motion: motion, style: style, children: React.element}
@module("react") external createDrag: (string, dragProps) => React.element = "createElement"
module Button = {
  @module("one/ui") @react.component external make: (~onClick: ReactEvent.Mouse.t => unit, ~children: React.element) => React.element = "Button"
}
