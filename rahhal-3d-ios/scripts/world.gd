extends Node3D

@export var terrain_size := 160.0
@export var tree_count := 90

func _ready() -> void:
    _build_environment()
    _build_ground()
    _scatter_world()

func _build_environment() -> void:
    var env := Environment.new()
    env.background_mode = Environment.BG_SKY
    env.sky = Sky.new()
    env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
    env.ambient_light_color = Color(0.72, 0.79, 0.86)
    env.ambient_light_energy = 0.7
    env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
    var world_env := WorldEnvironment.new()
    world_env.environment = env
    add_child(world_env)
    var sun := DirectionalLight3D.new()
    sun.rotation_degrees = Vector3(-48, -28, 0)
    sun.light_energy = 1.25
    add_child(sun)

func _build_ground() -> void:
    var body := StaticBody3D.new()
    body.name = "Ground"
    add_child(body)
    var mesh := MeshInstance3D.new()
    var plane := PlaneMesh.new()
    plane.size = Vector2(terrain_size, terrain_size)
    mesh.mesh = plane
    var mat := StandardMaterial3D.new()
    mat.albedo_color = Color(0.22, 0.38, 0.20)
    mat.roughness = 1.0
    mesh.material_override = mat
    body.add_child(mesh)
    var collision := CollisionShape3D.new()
    var shape := BoxShape3D.new()
    shape.size = Vector3(terrain_size, 0.2, terrain_size)
    collision.shape = shape
    collision.position.y = -0.1
    body.add_child(collision)

func _scatter_world() -> void:
    var rng := RandomNumberGenerator.new()
    rng.randomize()
    for i in tree_count:
        var tree := Node3D.new()
        tree.position = Vector3(rng.randf_range(-terrain_size/2, terrain_size/2), 0, rng.randf_range(-terrain_size/2, terrain_size/2))
        if tree.position.length() < 9.0:
            continue
        add_child(tree)
        var trunk := MeshInstance3D.new()
        var trunk_mesh := CylinderMesh.new()
        trunk_mesh.top_radius = 0.18
        trunk_mesh.bottom_radius = 0.28
        trunk_mesh.height = rng.randf_range(1.8, 2.8)
        trunk.mesh = trunk_mesh
        var bark := StandardMaterial3D.new()
        bark.albedo_color = Color(0.28, 0.17, 0.10)
        trunk.material_override = bark
        trunk.position.y = trunk_mesh.height / 2
        tree.add_child(trunk)
        var crown := MeshInstance3D.new()
        var crown_mesh := SphereMesh.new()
        crown_mesh.radius = rng.randf_range(0.8, 1.35)
        crown_mesh.height = crown_mesh.radius * 2.0
        crown.mesh = crown_mesh
        var leaves := StandardMaterial3D.new()
        leaves.albedo_color = Color(0.12, rng.randf_range(0.28, 0.42), 0.16)
        crown.material_override = leaves
        crown.position.y = trunk_mesh.height + crown_mesh.radius * 0.55
        tree.add_child(crown)
