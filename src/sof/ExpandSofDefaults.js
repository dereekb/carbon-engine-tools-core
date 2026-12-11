let runtimeDefaults;

/**
 * Loads the graph-class families only when a caller explicitly asks for the
 * default-expanded SOF projection. The canonical sparse SOF path therefore
 * remains class-free and does not pay this module-evaluation cost.
 */
export async function PrepareSofDefaults()
{
    runtimeDefaults ??= Promise.all([
        import("@carbonenginejs/runtime/blue"),
        import("@carbonenginejs/runtime/trinity"),
        import("@carbonenginejs/runtime/audio/trinity"),
    ]).then(([{ blue }]) => blue.classes);
    return runtimeDefaults;
}

/** Constructs without Initialize and writes its persisted values, runtime class defaults included. */
export async function ExpandSofDefaults(values)
{
    const classes = await PrepareSofDefaults();
    const Class = classes.GetClassRegistration(values._type).type;
    return classes.graph.GetValues(classes.graph.ClassFrom(Class, values, { skipInitialize: true }));
}
