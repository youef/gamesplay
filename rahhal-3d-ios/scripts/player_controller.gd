extends CharacterBody3D

@export var walk_speed := 5.0
@export var sprint_speed := 8.5
@export var jump_velocity := 5.5
@export var acceleration := 18.0
@export var look_sensitivity := 0.006

@onready var camera_pivot: Node3D = $CameraPivot
var gravity: float = ProjectSettings.get_setting("physics/3d/default_gravity")
var mobile_move := Vector2.ZERO
var mobile_look := Vector2.ZERO
var sprinting := false
var _jump_requested := false

func _physics_process(delta: float) -> void:
    if not is_on_floor():
        velocity.y -= gravity * delta
    var input := Input.get_vector("move_left", "move_right", "move_forward", "move_back")
    input += mobile_move
    input = input.limit_length(1.0)
    var basis := camera_pivot.global_transform.basis
    var forward := -basis.z
    var right := basis.x
    forward.y = 0
    right.y = 0
    forward = forward.normalized()
    right = right.normalized()
    var direction := (right * input.x + forward * -input.y).normalized()
    var speed := sprint_speed if sprinting or Input.is_action_pressed("sprint") else walk_speed
    var target := direction * speed
    velocity.x = move_toward(velocity.x, target.x, acceleration * delta)
    velocity.z = move_toward(velocity.z, target.z, acceleration * delta)
    if (Input.is_action_just_pressed("jump") or _consume_mobile_jump()) and is_on_floor():
        velocity.y = jump_velocity
    if direction.length() > 0.05:
        var target_angle := atan2(direction.x, direction.z)
        rotation.y = lerp_angle(rotation.y, target_angle, 10.0 * delta)
    camera_pivot.rotation.x = clamp(camera_pivot.rotation.x - mobile_look.y * look_sensitivity, -0.85, 0.35)
    camera_pivot.rotation.y -= mobile_look.x * look_sensitivity
    mobile_look = Vector2.ZERO
    move_and_slide()

func _consume_mobile_jump() -> bool:
    var requested := _jump_requested
    _jump_requested = false
    return requested

func set_mobile_move(value: Vector2) -> void:
    mobile_move = value.limit_length(1.0)

func set_mobile_look(delta: Vector2) -> void:
    mobile_look += delta

func request_jump() -> void:
    _jump_requested = true

func set_sprinting(value: bool) -> void:
    sprinting = value
