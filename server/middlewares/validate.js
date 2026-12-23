export function validatePrompt(req, res, next)
{
    const userInput = req.body?.prompt;

    if (typeof userInput !== "string")
    {
        return res.status(400).json({
            error: "Prompt must be a string"
        });
    }

    const trimmed = userInput.trim();

    if (!trimmed)
    {
        return res.status(400).json({
            error: "Prompt cannot be empty"
        });
    }

    if (trimmed.length > 1000)
    {
        return res.status(400).json({
            error: "Prompt cannot exceed 1000 characters"
        });
    }

    req.body.prompt = trimmed;
    // required
    next();
}