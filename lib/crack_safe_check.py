import time

def crack_safe_helper(actual_combination: str, on_attempt=None):
    """Crack the safe. Optionally call on_attempt(attempts) after each guess."""
    start_time = time.perf_counter()
    attempts = 0
    current_guess = list("0000000000")

    def get_feedback(guess_str):
        nonlocal attempts
        attempts += 1
        if on_attempt:
            on_attempt(attempts)
        correct_count = 0
        for i in range(10):
            if guess_str[i] == actual_combination[i]:
                correct_count += 1
        return correct_count

    for i in range(10):
        last_correct = get_feedback("".join(current_guess))
        
        for digit in range(1, 10):
            if last_correct == 10:
                break
                
            current_guess[i] = str(digit)
            new_feedback = get_feedback("".join(current_guess))
            
            if new_feedback > last_correct:
                last_correct = new_feedback
                break
            elif new_feedback < last_correct:
                current_guess[i] = str(int(current_guess[i]) - 1)
                break
            last_correct = new_feedback

    runtime = time.perf_counter() - start_time
    return attempts, runtime
