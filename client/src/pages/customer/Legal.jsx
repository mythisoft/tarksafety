import { useEffect, useState } from 'react';
import api from '../../services/api';

const lastUpdated = '21 August 2026';
const defaultContactEmail = 'hello@tarksafety.com';

function useContactEmail() {
	const [email, setEmail] = useState(defaultContactEmail);

	useEffect(() => {
		api
			.get('/content/contact')
			.then((res) => {
				if (res.data?.email) setEmail(res.data.email);
			})
			.catch(() => {});
	}, []);

	return email;
}

export function PrivacyPolicy() {
	const contactEmail = useContactEmail();

	return (
		<section className="section page">
			<div className="container narrow legal-copy">
				<span className="eyebrow green">LEGAL</span>
				<h1>Privacy Policy</h1>
				<p className="legal-updated">Last updated: {lastUpdated}</p>
				<p>
					TARK Safety respects your privacy. This policy explains what information we collect
					through this website, how we use it, and the choices available to you.
				</p>

				<h2>Information we collect</h2>
				<p>
					We collect information you choose to provide when you contact us, request product
					information, or submit an enquiry. This may include your name, company, email address,
					phone number, location, and the contents of your message.
				</p>
				<p>
					We may also receive basic technical information, such as browser type, device
					information, and pages visited, when needed to operate and protect the website.
				</p>

				<h2>How we use information</h2>
				<ul>
					<li>To respond to enquiries and provide requested product or service information.</li>
					<li>To communicate with you about a business request or ongoing relationship.</li>
					<li>To maintain, secure, and improve the website and our services.</li>
					<li>To meet legal, regulatory, and fraud-prevention requirements.</li>
				</ul>

				<h2>Sharing and retention</h2>
				<p>
					We do not sell your personal information. We may share it with trusted service providers
					who help us operate the website or respond to your request, or when required by law.
					We retain information only for as long as reasonably necessary for the purpose it was
					collected, our business records, and legal obligations.
				</p>

				<h2>Your choices</h2>
				<p>
					You may ask us to access, correct, or delete personal information you have submitted,
					subject to applicable law. To make a privacy request, contact us at{' '}
					<a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
				</p>

				<h2>Policy updates</h2>
				<p>
					We may update this policy as our services or legal requirements change. The latest
					version will be posted on this page with its updated date.
				</p>
			</div>
		</section>
	);
}

export function Terms() {
  const contactEmail = useContactEmail();

	return (
		<section className="section page">
			<div className="container narrow legal-copy">
				<span className="eyebrow green">LEGAL</span>
				<h1>Terms of Use</h1>
				<p className="legal-updated">Last updated: {lastUpdated}</p>
				<p>
					By using the TARK Safety website, you agree to these terms. If you do not agree with
					them, please do not use the website.
				</p>

				<h2>Website information</h2>
				<p>
					This website provides general information about TARK Safety and its products. Product
					descriptions, images, availability, specifications, and other information may change
					without notice and should be confirmed with us before making a purchasing decision.
				</p>

				<h2>Permitted use</h2>
				<p>
					You may use this website for lawful, personal, and business purposes. You must not
					misuse the website, attempt to gain unauthorised access, interfere with its operation,
					or use its content in a way that infringes another person’s rights.
				</p>

				<h2>Intellectual property</h2>
				<p>
					The TARK Safety name, branding, text, images, and other website content belong to TARK
					Safety or its licensors. You may not copy, modify, distribute, or commercially exploit
					that content without prior written permission.
				</p>

				<h2>Third-party links</h2>
				<p>
					The website may contain links to third-party websites. TARK Safety does not control or
					endorse those sites and is not responsible for their content, availability, or privacy
					practices.
				</p>

				<h2>Disclaimer and liability</h2>
				<p>
					The website is provided on an “as available” basis. To the extent permitted by law,
					TARK Safety makes no guarantee that the website or its information will always be
					complete, accurate, secure, or uninterrupted. Nothing on this website replaces product
					instructions, technical guidance, or a site-specific safety assessment.
				</p>

				<h2>Contact</h2>
				<p>
					Questions about these terms can be sent to{' '}
					<a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
				</p>
			</div>
		</section>
	);
}
