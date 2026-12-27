import { useState } from 'react';
import MarkdownRenderer from './MarkdownRenderer';


function MCQ({ mcq, number })
{
    const [selected, setSelected] = useState(null);

    const answered = selected !== null;
    const correct = selected === mcq.answer;


    function optionStyle(index)
    {
        if (!answered)
        {
            return "border-white/15 hover:bg-white/10 cursor-pointer";
        }

        if (index === mcq.answer)
        {
            return "bg-emerald-400/15 border-emerald-400/60";
        }

        if (index === selected)
        {
            return "bg-rose-400/15 border-rose-400/60";
        }

        return "border-white/10 opacity-60";
    }


    return (
        <fieldset
            className="min-w-0 rounded-2xl border border-white/15
                       bg-white/5 p-5"
        >

            <legend className="px-2 text-pink-200 font-semibold">
                Question {number}
            </legend>


            <MarkdownRenderer content={mcq.question} />


            <div className="mt-5 space-y-3">

                {mcq.options.map((option, index) => (

                    <button
                        key={index}
                        type="button"
                        disabled={answered}
                        onClick={() => setSelected(index)}
                        className={`flex items-center gap-4
                                    w-full text-left rounded-xl
                                    border px-4 py-3 transition-colors
                                    ${optionStyle(index)}`}
                    >

                        <span className="shrink-0 text-pink-200 font-semibold">
                            {String.fromCharCode(65 + index)}.
                        </span>

                        <span className="flex-1 min-w-0">
                            {option}
                        </span>

                        {answered && index === mcq.answer && (
                            <span className="text-emerald-300">✓</span>
                        )}

                        {answered && index === selected && !correct && (
                            <span className="text-rose-300">✕</span>
                        )}

                    </button>

                ))}

            </div>


            {answered && (

                <div className="mt-5 border-t border-white/15 pt-4">

                    <p
                        role="status"
                        className={`mb-3 font-semibold ${
                            correct ? "text-emerald-300" : "text-rose-300"
                        }`}
                    >
                        {correct
                            ? "Correct!"
                            : `Incorrect. The correct answer is ${String.fromCharCode(65 + mcq.answer)}.`}
                    </p>

                    <MarkdownRenderer content={mcq.explanation} />

                    <button
                        type="button"
                        onClick={() => setSelected(null)}
                        className="mt-4 text-sm text-pink-300
                                   hover:text-pink-100 cursor-pointer"
                    >
                        Try again ↻
                    </button>

                </div>

            )}

        </fieldset>
    );
}

export default MCQ;