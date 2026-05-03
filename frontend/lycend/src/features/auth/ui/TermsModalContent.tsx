import React from "react";
const TermsModalContent = ({ onAccept }: { onAccept?: () => void }) => (
	<div>
		<div>Terms of Use</div>
		{onAccept && (
			<button onClick={onAccept}>Aceitar</button>
		)}
	</div>
);
export default TermsModalContent;
