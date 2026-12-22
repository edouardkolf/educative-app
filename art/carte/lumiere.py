def light(sc,sun=3.6,amb=.85):
    l=bpy.data.lights.new('sun','SUN'); l.energy=sun; l.angle=math.radians(7); l.color=(1,.93,.80); o=bpy.data.objects.new('sun',l); sc.collection.objects.link(o)
    o.rotation_euler=Vector((-.75,-.42,1.0)).to_track_quat('Z','Y').to_euler()
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(.62,.78,1.0,1); bg.inputs[1].default_value=amb
