import Contact from "@/components/site/Contact";
import FitCheck from "@/components/site/FitCheck";
import ChatWidget from "@/components/ChatWidget";
export default function Home() {
  return (
    <>
      <header id="top">
        <nav className="wrap">
          <a className="brand" href="#">
            <svg aria-hidden="true" width="36" height="36" viewBox="0 0 36 36">
              <path
                stroke="#00695f"
                strokeWidth="7"
                strokeLinejoin="round"
                d="M5 32V5l26 26V4"
                fill="none"
              />
              <circle cx="31" cy="5" r="5" fill="#ffb92b" />
            </svg>
            Novaric Labs
          </a>
          <div className="links">
            <a href="#examples">What we build</a>
            <a href="#how">How we work</a>
            <a href="#fit">AI fit check</a>
            <a className="action" href="#contact">
              Get in touch
            </a>
          </div>
        </nav>
      </header>
      <main id="main">
        <div className="hero">
          <div className="wrap lead">
            <div className="intro">
              <div className="where">
                <svg
                  width="17"
                  height="21"
                  viewBox="0 0 18 22"
                  aria-hidden="true"
                >
                  <path
                    fill="currentColor"
                    d="M9 22Q1 13 1 9a8 8 0 1 1 16 0q0 4-8 13"
                  />
                  <circle cx="9" cy="9" r="3.4" fill="white" />
                </svg>
                On-site AI consulting in Charlotte
              </div>
              <h1>Custom software that cuts busywork.</h1>
              <p>
                We visit your business, build apps around the way you work and
                train your staff to use AI where it helps. We can stay on as
                your technology team.
              </p>
              <a className="action" href="#contact">
                Request an on-site visit
              </a>
              <a className="secondary" href="#examples">
                See examples
              </a>
            </div>
            <img
              className="town"
              src="/charlotte.svg"
              alt=""
              width="650"
              height="490"
            />
          </div>
        </div>
        <section className="wrap section-pad" id="examples">
          <span id="work" aria-hidden="true"></span>
          <h2 id="pick">What slows your team down?</h2>
          <div className="choices" role="radiogroup" aria-labelledby="pick">
            <input type="radio" name="task" id="quotes" defaultChecked />
            <label htmlFor="quotes">Missed follow-ups</label>
            <input type="radio" name="task" id="orders" />
            <label htmlFor="orders">Repeat data entry</label>
            <input type="radio" name="task" id="forms" />
            <label htmlFor="forms">Too much paperwork</label>
            <div className="example quotes">
              <div>
                <h3>See who needs a call today.</h3>
                <p>
                  We can build a shared list that shows every open quote, who
                  sent it and when to follow up.
                </p>
                <strong>How we’d measure success</strong>
                <p>Do more customers get a call back on time?</p>
              </div>
              <div className="sample">
                <b>Quote follow-ups</b>
                <small>Example from a service business</small>
                <div>
                  Fence repair <mark>Call today</mark>
                </div>
                <div>
                  Patio estimate <span>Tomorrow</span>
                </div>
                <div>
                  Gate installation <span>✓ Called</span>
                </div>
              </div>
            </div>
            <div className="example orders">
              <div>
                <h3>Enter order details once.</h3>
                <p>
                  We can connect your order form to your billing software. Your
                  staff review the invoice before sending it.
                </p>
                <strong>How we’d measure success</strong>
                <p>
                  How much time does each order take? How many invoices need
                  corrections?
                </p>
              </div>
              <div className="sample">
                <b>Invoice draft</b>
                <small>Example created from an order</small>
                <div>
                  Window cleaning <span>$180</span>
                </div>
                <div>
                  Screen repair <span>$45</span>
                </div>
                <div>
                  Total $225 <mark>Ready for review</mark>
                </div>
              </div>
            </div>
            <div className="example forms">
              <div>
                <h3>Find missing details faster.</h3>
                <p>
                  AI can read incoming forms, pull out key details and flag
                  what’s missing for your staff to check.
                </p>
                <strong>How we’d measure success</strong>
                <p>
                  Does review time go down without more mistakes slipping
                  through?
                </p>
              </div>
              <div className="sample">
                <b>Service request</b>
                <small>Example of an AI-assisted review</small>
                <div>
                  Job <span>Repair a leak</span>
                </div>
                <div>
                  Address <span>✓ Provided</span>
                </div>
                <div>
                  Unit number <mark>Missing</mark>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section id="how" className="how">
          <span id="approach" aria-hidden="true"></span>
          <div className="wrap section-pad split">
            <div>
              <h2>Custom software and AI enablement.</h2>
              <p>
                Need an app your current software can’t provide? We’ll build it
                with you. Want to use AI in your daily work? We’ll help you
                choose the right tools, connect them to your systems and train
                your team.
              </p>
            </div>
            <ol>
              <li>
                <h3>Walk us through a real job</h3>We come to you, learn where
                work gets stuck and agree on a goal, like getting quotes out
                faster.
              </li>
              <li>
                <h3>Try the tool as we build it</h3>Your staff test an early
                version. We adjust it together and show everyone how to use it.
              </li>
              <li>
                <h3>Check the results together</h3>We compare your results
                before and after launch. With ongoing support, we fix issues and
                build the next improvements you need.
              </li>
            </ol>
          </div>
        </section>
        <FitCheck />
        <section className="wrap section-pad split" id="faq">
          <h2>Before we visit</h2>
          <div>
            <details>
              <summary>What does it cost?</summary>
              <p>
                We agree on a fixed price for the first eight-week project
                before work begins. Ongoing support is optional and priced
                separately.
              </p>
            </details>
            <details>
              <summary>Do we need to know anything about AI?</summary>
              <p>
                No. Just show us a task you want to improve. If a change to your
                existing software would do the job, we’ll tell you.
              </p>
            </details>
            <details>
              <summary>Can we keep using our current software?</summary>
              <p>
                We start with the tools you use today, like email and
                spreadsheets. We explain any changes or extra costs before you
                decide.
              </p>
            </details>
            <details>
              <summary>Who owns the finished app?</summary>
              <p>
                You do. We give you the code, instructions and training so you
                can run it yourself or keep us on as your software team.
              </p>
            </details>
          </div>
        </section>
        <Contact />
      </main>
      <footer className="wrap">
        <b>Novaric Labs</b>
        <a href="mailto:hello@novariclabs.com">hello@novariclabs.com</a>
        <a href="#">Back to top</a>
      </footer>
      <ChatWidget />
    </>
  );
}
