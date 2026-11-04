import { useCallback, useEffect, useRef } from "react";
import type { ModalVariant } from "../types";
import { useQuote } from "../hooks/quotesHook";

const badgeStyle = ['primary', 'secondary', 'accent', 'info', 'success', 'error', 'warning'];

export default function QuoteModal() {
    const { isTagsAndAuthors, setOptions, allAuthors, allTags, modalVariant, setModalVariant } = useQuote()
    const shuffleBadgeStyle = (badgeStyle: string[]) => {
        return badgeStyle[Math.ceil(Math.random() * badgeStyle.length)]
    }

    const modalRef = useRef<HTMLDialogElement>(null);
    const openModal = () => {
        modalRef.current?.showModal()
    };

    const newRequest = (value: string) => {
        const dialog = modalRef.current;
        if (!dialog) return;
        if (!modalVariant || !value) {
            setOptions && setOptions({ filterName: 'random' })
            dialog.close()
            return;
        }
        if (setOptions) setOptions({ filterName: modalVariant, filterValue: value })
        dialog.close()
    }



    useEffect(() => {
        openModal()
    }, [modalVariant])

    useEffect(() => {
        const dialog = modalRef.current;
        if (!dialog) return;
        const handleClose = () => {
            setModalVariant && setModalVariant(null)
        };
        dialog.addEventListener("close", handleClose);
        return () => {
            dialog.removeEventListener("close", handleClose);
        };
    }, [modalVariant]);


    if (!modalVariant || !isTagsAndAuthors) return

    return (<dialog ref={modalRef} id="quote-modal" className="modal">
        <div className="modal-box">
            <h3 className="font-bold text-lg uppercase"> {modalVariant} </h3>
            <p className="py-1 text-xs text-stone-500">Press ESC key or click outside to close</p>

            <div className="mt-6 flex flex-wrap gap-2 w-full m-auto">
                {modalVariant === 'tag' && allTags &&
                    allTags?.map((tag, i) => (
                        <span onClick={() => newRequest(tag as string)}
                            className={`cursor-pointer badge badge-${shuffleBadgeStyle(badgeStyle)} badge-soft`} key={i}> {tag} </span>
                    ))
                }

                {modalVariant === 'authorName' && allTags &&
                    allAuthors?.map((author, i) => (
                        <span onClick={() => newRequest(author as string)}
                            className={`cursor-pointer badge badge-${shuffleBadgeStyle(badgeStyle)} badge-soft`} key={i}> {author} </span>
                    ))
                }
            </div>
        </div>
        <form method="dialog" className="modal-backdrop">
            <button>close</button>
        </form>
    </dialog>)
}