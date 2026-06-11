"""Interface de terminal do PixGuard."""

from agent import PixGuardAgent


def main() -> None:
    agent = PixGuardAgent()
    print("PixGuard - segurança no Pix e prevenção a golpes")
    print("Não envie senhas, códigos, documentos ou dados completos de cartão.")
    print("Digite 'sair' para encerrar.\n")

    while True:
        try:
            question = input("Você: ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            break
        if question.lower() in {"sair", "exit", "quit"}:
            break

        result = agent.answer(question)
        print(f"\nPixGuard:\n{result['answer']}")
        if result["sources"]:
            print("\nFontes:")
            for source in result["sources"]:
                print(f"- [{source['id']}] {source['organization']}: {source['url']}")
        print()


if __name__ == "__main__":
    main()
