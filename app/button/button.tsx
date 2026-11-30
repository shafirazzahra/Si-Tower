"use client"


import { ButtonSuccess, ButtonWarning, ButtonDanger, ButtonSuccesOutline, ButtonWarningOutline, ButtonDangerOutline } from "../../components/button";


const TestButton = () => {
    return(
        <div className="m-10">
            <ButtonSuccess type="button" onClick={() => alert("Success button clicked!")}>
                Success Button
            </ButtonSuccess>
            <ButtonWarning type="button" className="ml-2" onClick={() => alert("Warning button clicked!")}>
                Warning Button
            </ButtonWarning>
            <ButtonDanger type="button" className="ml-2" onClick={() => alert("Danger button clicked!")}>
                Danger Button
            </ButtonDanger>
            <ButtonSuccesOutline type="button" className="ml-2" onClick={() => alert("Succes button Outline clicked!")}>
                Succes Outline Button
            </ButtonSuccesOutline>
            <ButtonWarningOutline type="button" className="ml-2" onClick={() => alert("Danger outline button clicked")}>
                Danger Outline Button
            </ButtonWarningOutline>
            <ButtonDangerOutline type="button" className="ml-2" onClick={() => alert("Outline info button clicked")}>
                Outline Info Button
            </ButtonDangerOutline>
        </div>
    )
}


export default TestButton;

