import { useState } from "react";
import FeedbackForm from "../feedback-form";
import Weather from "../weather";
import AslClock from "./asl-clock";
import MilitaryClock from "./military-clock";
import NextMeetupCountdown from "./next-meetup-countdown";
import "./styles.css";

export default function Footer() {
	const [bugOpen, setBugOpen] = useState(false);

	return (
		<>
			{/* Wave 70c: spacer reserves space so page content doesn't hide behind fixed footer */}
			<div className="cdn-footer-spacer" aria-hidden="true" />
			<footer id="site-footer" className="cdn-footer" role="contentinfo">
				<div className="cdn-footer-bar">
					<div className="cdn-footer-left">
						<MilitaryClock />
						<AslClock />
						<NextMeetupCountdown />
					</div>
					<div className="cdn-footer-weather">
						<Weather />
					</div>
					<button
						type="button"
						className="cdn-version"
						onClick={() => setBugOpen(true)}
						aria-haspopup="dialog"
						aria-label="report a bug"
						title="report a bug"
					>
						0.0.0147
					</button>
				</div>
			</footer>
			{bugOpen ? (
				<FeedbackForm
					open={bugOpen}
					onClose={() => setBugOpen(false)}
					kind="bug"
				/>
			) : null}
		</>
	);
}
