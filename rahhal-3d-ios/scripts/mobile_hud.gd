extends CanvasLayer

@onready var player: CharacterBody3D = get_parent().get_node("Player")
var joystick_origin := Vector2.ZERO
var joystick_touch := -1
var look_touch := -1
var jump_button: Button
var sprint_button: Button

func _ready() -> void:
    _create_controls()
    get_viewport().size_changed.connect(_layout_controls)

func _create_controls() -> void:
    var root := Control.new()
    root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    add_child(root)

    var pad := Control.new()
    pad.name = "MovePad"
    pad.position = Vector2(42, -205)
    pad.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
    pad.custom_minimum_size = Vector2(180, 180)
    root.add_child(pad)
    var base := ColorRect.new()
    base.size = Vector2(150, 150)
    base.position = Vector2(15, 15)
    base.color = Color(0.05, 0.08, 0.10, 0.35)
    base.mouse_filter = Control.MOUSE_FILTER_IGNORE
    pad.add_child(base)
    var knob := ColorRect.new()
    knob.size = Vector2(58, 58)
    knob.position = Vector2(61, 61)
    knob.color = Color(0.85, 0.92, 0.95, 0.65)
    knob.mouse_filter = Control.MOUSE_FILTER_IGNORE
    pad.add_child(knob)

    jump_button = _make_button(root, "قفز", Vector2(-155, -190), Vector2(105, 105))
    sprint_button = _make_button(root, "ركض", Vector2(-270, -95), Vector2(90, 90))
    jump_button.pressed.connect(player.request_jump)
    sprint_button.button_down.connect(func(): player.set_sprinting(true))
    sprint_button.button_up.connect(func(): player.set_sprinting(false))
    _layout_controls()

func _make_button(parent: Control, caption: String, offset: Vector2, dimensions: Vector2) -> Button:
    var b := Button.new()
    b.text = caption
    b.size = dimensions
    b.position = offset
    b.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
    b.add_theme_font_size_override("font_size", 24)
    parent.add_child(b)
    return b

func _layout_controls() -> void:
    if jump_button:
        jump_button.position = Vector2(-155, -190)
        sprint_button.position = Vector2(-270, -95)

func _input(event: InputEvent) -> void:
    if event is InputEventScreenTouch:
        if event.pressed:
            if event.position.x < get_viewport().size.x * 0.42 and joystick_touch == -1:
                joystick_touch = event.index
                joystick_origin = event.position
            elif event.position.x > get_viewport().size.x * 0.48 and look_touch == -1:
                look_touch = event.index
        else:
            if event.index == joystick_touch:
                joystick_touch = -1
                player.set_mobile_move(Vector2.ZERO)
            if event.index == look_touch:
                look_touch = -1
    elif event is InputEventScreenDrag:
        if event.index == joystick_touch:
            var delta: Vector2 = (event.position - joystick_origin) / 65.0
            player.set_mobile_move(Vector2(clamp(delta.x, -1, 1), clamp(delta.y, -1, 1)))
        elif event.index == look_touch:
            player.set_mobile_look(event.relative)
