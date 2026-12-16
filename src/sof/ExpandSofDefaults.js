let runtimeDefaults;

/**
 * Loads the graph-class families, once, when something needs them: the
 * default-expanded SOF projection, or a build that inlines a document, which
 * resMan reads as an object. Opening a catalogue does not pay for them.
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
