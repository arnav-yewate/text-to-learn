import mongoose from "mongoose";

const { Schema } = mongoose;
const text = {
    type: String,
    required: true,
    trim: true
};

//_id created by mongoose bydefault
const lessonOutlineSchema = new Schema({
    title: text
});


const moduleSchema = new Schema(
    {
        title: text,
        objective: text,

        lessons: [lessonOutlineSchema]
    }
);

const courseSchema = new Schema({
    createdBy: {
        ...text,
        index: true
    },

    originalPrompt: text,

    title: text,

    description: text,

    level: {
        type: String,
        required: true,
        enum: [
            "Beginner",
            "Intermediate",
            "Advanced"
        ]
    },

    prerequisites: [text],

    modules: [moduleSchema],

}, {
    timestamps: true
});

export default mongoose.model("Course", courseSchema);