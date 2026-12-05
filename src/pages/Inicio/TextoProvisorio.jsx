// Selo próprio da página: o selo geral de exemplo (ExampleBadge) é de outra issue (AB-013).
// Texto lido como uma frase só: "Texto provisório: o texto definitivo ainda será definido."
export default function TextoProvisorio() {
  return (
    <p className="inicio__provisorio">
      <strong className="inicio__selo">Texto provisório:</strong> o texto definitivo ainda será
      definido.
    </p>
  );
}
