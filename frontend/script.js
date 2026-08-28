
const API_BASE = "https://customer-churn-prediction-1y9h.onrender.com";


/* =========================================
   DOM ELEMENTS
========================================= */

const form = document.getElementById("predictionForm");

const predictButton =
    document.getElementById("predictButton");

const buttonText =
    document.getElementById("buttonText");

const formError =
    document.getElementById("formError");

const retryButton =
    document.getElementById("retryButton");

const predictionBadge =
    document.getElementById("predictionBadge");


/* Prediction states */

const readyState =
    document.getElementById("readyState");

const analyzingState =
    document.getElementById("analyzingState");

const successState =
    document.getElementById("successState");

const errorState =
    document.getElementById("errorState");


/* Prediction result elements */

const probabilityValue =
    document.getElementById("probabilityValue");

const predictionResult =
    document.getElementById("predictionResult");

const riskLevel =
    document.getElementById("riskLevel");

const resultDescription =
    document.getElementById("resultDescription");

const gaugeProgress =
    document.getElementById("gaugeProgress");


/* =========================================
   GAUGE CONFIGURATION
========================================= */

/*
    The SVG circle has a radius of 88.

    Circumference:

    2 × π × 88 ≈ 552.92

    We use approximately 553 for the
    gauge animation.
*/

const GAUGE_CIRCUMFERENCE = 553;


/* Set the initial gauge */

gaugeProgress.style.strokeDasharray =
    GAUGE_CIRCUMFERENCE;

gaugeProgress.style.strokeDashoffset =
    GAUGE_CIRCUMFERENCE;


/* =========================================
   HELPER FUNCTIONS
========================================= */


/*
    Show one prediction state and hide
    all other states.
*/

function showState(stateToShow) {

    const states = [
        readyState,
        analyzingState,
        successState,
        errorState
    ];

    states.forEach((state) => {
        state.classList.remove("active");
    });

    stateToShow.classList.add("active");
}


/*
    Change the small badge at the top
    of the prediction card.
*/

function setBadge(text) {

    predictionBadge.textContent = text;
}


/*
    Display a friendly error message
    underneath the form.
*/

function showFormError(message) {

    formError.textContent = message;
}


/*
    Clear the form error.
*/

function clearFormError() {

    formError.textContent = "";
}


/* =========================================
   VALIDATION
========================================= */

/*
    Validate all required form fields
    before communicating with the backend.
*/

function validateForm() {

    clearFormError();

    /*
        Browser-native validation checks
        required, min, max, etc.
    */

    if (!form.checkValidity()) {

        showFormError(
            "Please complete all required fields before analyzing."
        );

        form.reportValidity();

        return false;
    }


    /* Read numeric values */

    const tenure =
        Number(document.getElementById("tenure").value);

    const monthlyCharges =
        Number(
            document.getElementById("monthlyCharges").value
        );

    const totalCharges =
        Number(
            document.getElementById("totalCharges").value
        );


    /* Additional numeric validation */

    if (!Number.isInteger(tenure) || tenure < 0) {

        showFormError(
            "Please enter a valid tenure in months."
        );

        return false;
    }


    if (
        !Number.isFinite(monthlyCharges) ||
        monthlyCharges < 0
    ) {

        showFormError(
            "Please enter a valid monthly charge."
        );

        return false;
    }


    if (
        !Number.isFinite(totalCharges) ||
        totalCharges < 0
    ) {

        showFormError(
            "Please enter a valid total charge."
        );

        return false;
    }


    return true;
}


/* =========================================
   PAYLOAD CREATION
========================================= */

/*
    This function creates the JSON payload
    expected by the FastAPI Pydantic model.

    IMPORTANT:
    The property names below EXACTLY match
    your CustomerData class.

    We intentionally DO NOT include:

        AvgMonthlySpend
        HasMultipleServices

    because your backend creates those
    engineered features itself.
*/

function createPayload() {

    const payload = {

        gender:
            document.getElementById("gender").value,

        SeniorCitizen:
            Number(
                document.getElementById("seniorCitizen").value
            ),

        Partner:
            document.getElementById("partner").value,

        Dependents:
            document.getElementById("dependents").value,

        tenure:
            Number(
                document.getElementById("tenure").value
            ),

        PhoneService:
            document.getElementById("phoneService").value,

        MultipleLines:
            document.getElementById("multipleLines").value,

        InternetService:
            document.getElementById("internetService").value,

        OnlineSecurity:
            document.getElementById("onlineSecurity").value,

        OnlineBackup:
            document.getElementById("onlineBackup").value,

        DeviceProtection:
            document.getElementById("deviceProtection").value,

        TechSupport:
            document.getElementById("techSupport").value,

        StreamingTV:
            document.getElementById("streamingTV").value,

        StreamingMovies:
            document.getElementById("streamingMovies").value,

        Contract:
            document.getElementById("contract").value,

        PaperlessBilling:
            document.getElementById("paperlessBilling").value,

        PaymentMethod:
            document.getElementById("paymentMethod").value,

        MonthlyCharges:
            Number(
                document.getElementById("monthlyCharges").value
            ),

        TotalCharges:
            Number(
                document.getElementById("totalCharges").value
            )
    };


    return payload;
}


/* =========================================
   LOADING STATE
========================================= */

function setLoadingState(isLoading) {

    predictButton.disabled = isLoading;


    if (isLoading) {

        buttonText.textContent =
            "Analyzing...";

        setBadge("ANALYZING");

    } else {

        buttonText.textContent =
            "Analyze Customer";
    }
}


/* =========================================
   GAUGE
========================================= */

/*
    Update the circular gauge.

    The backend returns churn_probability
    as a percentage.

    Example:

        0.72 probability
        becomes
        72.00

    The gauge expects a number from
    0 to 100.
*/

function updateGauge(probability) {

    /*
        Keep the value safely between
        0 and 100.
    */

    const safeProbability =
        Math.max(
            0,
            Math.min(100, probability)
        );


    /*
        Calculate how much of the circle
        should remain hidden.

        0%   -> full dash offset
        100% -> zero dash offset
    */

    const offset =
        GAUGE_CIRCUMFERENCE -
        (
            safeProbability / 100
        ) *
        GAUGE_CIRCUMFERENCE;


    gaugeProgress.style.strokeDashoffset =
        offset;


    /*
        Change the visual gauge color
        according to the backend risk level.

        This is purely visual.

        We do NOT create our own risk
        classification because your backend
        already provides risk_level.
    */
}


/* =========================================
   RISK VISUAL
========================================= */

function updateRiskVisual(risk) {

    /*
        Reset the gauge to the normal
        red visual first.
    */

    gaugeProgress.style.stroke =
        "var(--red)";


    riskLevel.style.color =
        "var(--green)";


    /*
        The backend currently returns:

            High
            Medium
            Low

        We use these existing backend
        categories only.
    */

    if (risk === "High") {

        gaugeProgress.style.stroke =
            "var(--red)";

        riskLevel.style.color =
            "var(--red)";

    } else if (risk === "Medium") {

        gaugeProgress.style.stroke =
            "#f59e0b";

        riskLevel.style.color =
            "#f59e0b";

    } else if (risk === "Low") {

        gaugeProgress.style.stroke =
            "var(--green)";

        riskLevel.style.color =
            "var(--green)";
    }
}


/* =========================================
   RESULT DESCRIPTION
========================================= */

/*
    Create a short neutral explanation
    based ONLY on the risk_level returned
    by your backend.

    These descriptions are not used to
    make the prediction itself.
*/

function getResultDescription(risk) {

    if (risk === "High") {

        return (
            "The model estimates a higher probability " +
            "of customer churn for this profile."
        );
    }


    if (risk === "Medium") {

        return (
            "The model estimates a moderate probability " +
            "of customer churn for this profile."
        );
    }


    return (
        "The model estimates a relatively low probability " +
        "of customer churn for this profile."
    );
}


/* =========================================
   DISPLAY SUCCESS RESULT
========================================= */

function displayPrediction(data) {

    /*
        Check that the expected backend
        response fields exist.

        Your backend returns:

            prediction
            churn_probability
            risk_level
    */

    if (
        typeof data.prediction !== "string" ||
        typeof data.churn_probability !== "number" ||
        typeof data.risk_level !== "string"
    ) {

        throw new Error(
            "Invalid prediction response."
        );
    }


    const probability =
        Number(data.churn_probability);


    /*
        The backend returns the probability
        already multiplied by 100.

        Example:
            0.7234 -> 72.34
    */

    if (
        !Number.isFinite(probability) ||
        probability < 0 ||
        probability > 100
    ) {

        throw new Error(
            "Invalid probability value."
        );
    }


    /*
        Display the probability.
    */

    probabilityValue.textContent =
        `${probability.toFixed(2)}%`;


    /*
        Display the exact prediction string
        returned by FastAPI.

        Example:

            Likely to Churn

        or:

            Not Likely to Churn
    */

    predictionResult.textContent =
        data.prediction;


    /*
        Display the exact risk category
        returned by the backend.
    */

    riskLevel.textContent =
        data.risk_level;


    /*
        Display the neutral explanation.
    */

    resultDescription.textContent =
        getResultDescription(data.risk_level);


    /*
        Update the circular gauge.
    */

    updateGauge(probability);


    /*
        Update visual styling.
    */

    updateRiskVisual(data.risk_level);


    /*
        Change prediction badge.
    */

    setBadge("RESULT");


    /*
        Finally display the success state.
    */

    showState(successState);
}


/* =========================================
   API REQUEST
========================================= */

/*
    Send customer information to FastAPI.
*/

async function makePrediction(payload) {

    /*
        Make sure the user has configured
        the backend URL.
    */

    if (
        !API_BASE ||
        API_BASE === "YOUR_BACKEND_URL"
    ) {

        throw new Error(
            "Backend URL has not been configured."
        );
    }


    /*
        Remove a trailing slash if the user
        accidentally adds one.

        Example:

        https://example.onrender.com/

        becomes:

        https://example.onrender.com
    */

    const baseUrl =
        API_BASE.replace(/\/+$/, "");


    /*
        API REQUEST

        This matches your FastAPI endpoint:

            POST /predict
    */

    const response = await fetch(
        `${baseUrl}/predict`,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(payload)
        }
    );


    /*
        If FastAPI returns 422, 500, etc.,
        response.ok will be false.
    */

    if (!response.ok) {

        /*
            We intentionally do not display
            technical backend errors to users.
        */

        throw new Error(
            "The prediction service returned an error."
        );
    }


    /*
        Convert the response to JSON.
    */

    const data = await response.json();


    return data;
}


/* =========================================
   FORM SUBMISSION
========================================= */

form.addEventListener(
    "submit",
    async function (event) {

        /*
            Prevent the browser from reloading
            the page.
        */

        event.preventDefault();


        /*
            Validate before making API request.
        */

        if (!validateForm()) {

            showState(readyState);

            setBadge("READY");

            return;
        }


        /*
            Create exact FastAPI payload.
        */

        const payload =
            createPayload();


        /*
            Show analyzing state.
        */

        clearFormError();

        showState(analyzingState);

        setBadge("ANALYZING");

        setLoadingState(true);


        try {

            /*
                Send data to FastAPI.
            */

            const data =
                await makePrediction(payload);


            /*
                Display returned prediction.
            */

            displayPrediction(data);

        } catch (error) {

            /*
                Do not expose technical errors
                to normal users.

                Log the actual error for
                development/debugging.
            */

            console.error(
                "Prediction request failed:",
                error
            );


            /*
                Display friendly error state.
            */

            showState(errorState);

            setBadge("ERROR");

        } finally {

            /*
                Re-enable the button after
                the request finishes.
            */

            setLoadingState(false);
        }
    }
);


/* =========================================
   RETRY BUTTON
========================================= */

retryButton.addEventListener(
    "click",
    function () {

        /*
            Return to the ready state.

            The user can then press
            Analyze Customer again.
        */

        clearFormError();

        setBadge("READY");

        showState(readyState);
    }
);


/* =========================================
   INITIAL STATE
========================================= */

showState(readyState);

setBadge("READY");
