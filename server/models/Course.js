import mongoose from "mongoose";

const { Schema } = mongoose;
const text = {
    type: String,
    required: true,
    trim: true
};

//_id created by mongoose bydefault
const lessonOutlineSchema = new Schema({
    title: text,
    completed: {
        type: Boolean,
        default: false
    }
});


const moduleSchema = new Schema(
    {
        title: text,
        objective: text,

        lessons: [lessonOutlineSchema]
    }
);

const courseSchema = new Schema({
    createdBy: text,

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
courseSchema.index({ createdBy: 1, createdAt: -1, _id: -1 });
export default mongoose.model("Course", courseSchema);