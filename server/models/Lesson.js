import mongoose from "mongoose";

const { Schema } = mongoose;

const text = {
    type: String,
    required: true,
    trim: true
};

const mcqSchema = new Schema({
    question: text,

    options: [text],

    answer: {
        type: Number,
        required: true
    },

    explanation: text

}, {
    _id: false
});

const readingSchema = new Schema({
    title: text,

    url: String

}, {
    _id: false
});

const lessonSchema = new Schema({
    _id: {
        type: Schema.Types.ObjectId,
        required: true
    },

    courseId: {
        type: Schema.Types.ObjectId,
        ref: "Course",
        required: true,
        index: true
    },

    objectives: [text],

    keyTopics: [text],

    content: text,

    summary: text,

    hinglish: {
        type: String,
        trim: true
    },

    video: {
        query: text,
        videoId: String
    },

    mcqs: [mcqSchema],

    readings: [readingSchema]

}, {
    timestamps: true
});

export default mongoose.model("Lesson", lessonSchema);